using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BookStore.Shared;
using BookStore.Shared.Entities;
using InventoryService.Patterns.Adapter;

namespace InventoryService.Controllers
{
    [ApiController]
    [Route("inventory")]
    public class InventoryController : ControllerBase
    {
        private readonly BookStoreDbContext _context;
        private readonly IPaymentService _paymentService;

        public InventoryController(BookStoreDbContext context, IPaymentService paymentService)
        {
            _context = context;
            _paymentService = paymentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetInventory()
        {
            var inventory = await _context.Inventories
                .Include(i => i.Product)
                .Select(i => new {
                    i.InventoryId,
                    i.ProductId,
                    ProductName = i.Product != null ? i.Product.Name : "Unknown",
                    ProductSku = i.Product != null ? i.Product.Sku : "N/A",
                    ProductPrice = i.Product != null ? i.Product.Price : 0,
                    i.QuantityOnHand,
                    i.ReorderThreshold,
                    i.ReservedQuantity,
                    i.LastChecked
                })
                .ToListAsync();
            return Ok(inventory);
        }

        [HttpGet("{productId}")]
        public async Task<IActionResult> GetInventoryByProduct(long productId)
        {
            var item = await _context.Inventories
                .Include(i => i.Product)
                .FirstOrDefaultAsync(i => i.ProductId == productId);

            if (item == null) return NotFound(new { message = "Inventory item not found" });

            return Ok(new {
                item.InventoryId,
                item.ProductId,
                ProductName = item.Product != null ? item.Product.Name : "Unknown",
                item.QuantityOnHand,
                item.ReorderThreshold,
                item.ReservedQuantity,
                item.LastChecked
            });
        }

        [HttpPost("reserve")]
        public async Task<IActionResult> ReserveStock([FromBody] StockActionRequest request)
        {
            var item = await _context.Inventories.FirstOrDefaultAsync(i => i.ProductId == request.ProductId);
            if (item == null) return NotFound(new { message = "Product inventory not found" });

            if (item.QuantityOnHand < request.Quantity)
            {
                return BadRequest(new { message = "Insufficient stock available" });
            }

            item.QuantityOnHand -= request.Quantity;
            item.ReservedQuantity += request.Quantity;
            item.LastChecked = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Stock reserved successfully", onHand = item.QuantityOnHand, reserved = item.ReservedQuantity });
        }

        [HttpPost("release")]
        public async Task<IActionResult> ReleaseStock([FromBody] StockActionRequest request)
        {
            var item = await _context.Inventories.FirstOrDefaultAsync(i => i.ProductId == request.ProductId);
            if (item == null) return NotFound(new { message = "Product inventory not found" });

            item.ReservedQuantity = Math.Max(0, item.ReservedQuantity - request.Quantity);
            item.QuantityOnHand += request.Quantity;
            item.LastChecked = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Stock released successfully", onHand = item.QuantityOnHand, reserved = item.ReservedQuantity });
        }

        [HttpPost("adjust")]
        public async Task<IActionResult> AdjustStock([FromBody] StockAdjustRequest request)
        {
            var item = await _context.Inventories.FirstOrDefaultAsync(i => i.ProductId == request.ProductId);
            if (item == null)
            {
                // Create new inventory entry if it doesn't exist
                item = new Inventory
                {
                    ProductId = request.ProductId,
                    QuantityOnHand = request.QuantityOnHand,
                    ReorderThreshold = request.ReorderThreshold,
                    ReservedQuantity = 0,
                    LastChecked = DateTime.UtcNow
                };
                _context.Inventories.Add(item);
            }
            else
            {
                item.QuantityOnHand = request.QuantityOnHand;
                item.ReorderThreshold = request.ReorderThreshold;
                item.LastChecked = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Stock adjusted successfully", onHand = item.QuantityOnHand, threshold = item.ReorderThreshold });
        }

        [HttpGet("low-stock")]
        public async Task<IActionResult> GetLowStock()
        {
            var lowStock = await _context.Inventories
                .Include(i => i.Product)
                .Where(i => i.QuantityOnHand <= i.ReorderThreshold)
                .Select(i => new {
                    i.InventoryId,
                    i.ProductId,
                    ProductName = i.Product != null ? i.Product.Name : "Unknown",
                    ProductSku = i.Product != null ? i.Product.Sku : "N/A",
                    i.QuantityOnHand,
                    i.ReorderThreshold,
                    i.ReservedQuantity
                })
                .ToListAsync();

            return Ok(lowStock);
        }

        // --- Payment endpoint (calling our Adapter Pattern) ---
        [HttpPost("pay-order")]
        public async Task<IActionResult> PayOrder([FromBody] PaymentRequest request)
        {
            if (request == null || request.Amount <= 0 || string.IsNullOrEmpty(request.Reference))
            {
                return BadRequest(new { message = "Amount and reference are required" });
            }

            // Call the Adapter pattern implementation
            var result = await _paymentService.ProcessPaymentAsync(request.Amount, "VND", request.Reference);

            if (result.Success)
            {
                return Ok(new { success = true, transactionId = result.TransactionId, message = "Payment processed successfully via Stripe Adapter" });
            }
            else
            {
                return BadRequest(new { success = false, message = result.ErrorMessage });
            }
        }
    }

    public class StockActionRequest
    {
        public long ProductId { get; set; }
        public int Quantity { get; set; }
    }

    public class StockAdjustRequest
    {
        public long ProductId { get; set; }
        public int QuantityOnHand { get; set; }
        public int ReorderThreshold { get; set; }
    }

    public class PaymentRequest
    {
        public decimal Amount { get; set; }
        public string Reference { get; set; } = string.Empty;
    }
}
