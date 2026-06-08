using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BookStore.Shared;

namespace ReportService.Controllers
{
    [ApiController]
    [Route("reports")]
    public class ReportController : ControllerBase
    {
        private readonly BookStoreDbContext _context;

        public ReportController(BookStoreDbContext context)
        {
            _context = context;
        }

        [HttpGet("sales")]
        public async Task<IActionResult> GetSalesReport()
        {
            // Group orders by date (last 30 days) and compute total sales and count
            var startDate = DateTime.UtcNow.Date.AddDays(-30);
            var salesData = await _context.Orders
                .Where(o => o.OrderDate >= startDate && o.Status != "Cancelled")
                .GroupBy(o => o.OrderDate.Date)
                .Select(g => new
                {
                    Date = g.Key,
                    Revenue = g.Sum(o => o.TotalAmount),
                    OrderCount = g.Count()
                })
                .ToListAsync();

            // Format date after retrieval to avoid EF Core SQL Translation errors
            var formattedSalesData = salesData
                .Select(s => new {
                    Date = s.Date.ToString("yyyy-MM-dd"),
                    s.Revenue,
                    s.OrderCount
                })
                .OrderBy(s => s.Date)
                .ToList();

            var totalRevenue = await _context.Orders
                .Where(o => o.Status != "Cancelled")
                .SumAsync(o => o.TotalAmount);

            var totalOrders = await _context.Orders.CountAsync();

            return Ok(new
            {
                totalRevenue,
                totalOrders,
                chartData = formattedSalesData
            });
        }

        [HttpGet("inventory")]
        public async Task<IActionResult> GetInventoryReport()
        {
            var totalStock = await _context.Inventories.SumAsync(i => i.QuantityOnHand);
            var reservedStock = await _context.Inventories.SumAsync(i => i.ReservedQuantity);
            var lowStockCount = await _context.Inventories.CountAsync(i => i.QuantityOnHand <= i.ReorderThreshold);
            var totalProducts = await _context.Products.CountAsync();

            return Ok(new
            {
                totalProducts,
                totalStock,
                reservedStock,
                lowStockCount
            });
        }

        [HttpGet("top-products")]
        public async Task<IActionResult> GetTopProductsReport()
        {
            var topProducts = await _context.OrderItems
                .Include(oi => oi.Product)
                .GroupBy(oi => new { oi.ProductId, ProductName = oi.Product != null ? oi.Product.Name : "Unknown" })
                .Select(g => new
                {
                    ProductId = g.Key.ProductId,
                    ProductName = g.Key.ProductName,
                    QuantitySold = g.Sum(oi => oi.Quantity),
                    TotalRevenue = g.Sum(oi => oi.Subtotal)
                })
                .OrderByDescending(g => g.QuantitySold)
                .Take(5)
                .ToListAsync();

            return Ok(topProducts);
        }
    }
}
