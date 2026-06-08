using System;
using System.Threading.Tasks;

namespace InventoryService.Patterns.Adapter
{
    public interface IPaymentService
    {
        Task<PaymentResult> ProcessPaymentAsync(decimal amount, string currency, string reference);
    }

    public class PaymentResult
    {
        public bool Success { get; set; }
        public string TransactionId { get; set; } = string.Empty;
        public string ErrorMessage { get; set; } = string.Empty;
    }

    // The Adaptee: External Stripe API (Mock)
    public class ExternalStripeGateway
    {
        public StripeChargeResult Charge(double usdAmount, string desc)
        {
            // Simulate external payment gateway success
            return new StripeChargeResult
            {
                ChargeId = "ch_" + Guid.NewGuid().ToString().Replace("-", "").Substring(0, 16).ToUpper(),
                Status = "succeeded"
            };
        }
    }

    public class StripeChargeResult
    {
        public string ChargeId { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }

    // The Adapter: Adapts ExternalStripeGateway to IPaymentService
    public class PaymentGatewayAdapter : IPaymentService
    {
        private readonly ExternalStripeGateway _externalGateway;

        public PaymentGatewayAdapter()
        {
            _externalGateway = new ExternalStripeGateway();
        }

        public Task<PaymentResult> ProcessPaymentAsync(decimal amount, string currency, string reference)
        {
            // Converted: Convert VND amount to USD for Stripe mock
            double amountInUsd = (double)(amount / 25000m);
            if (amountInUsd <= 0) amountInUsd = 1.00;

            try
            {
                var result = _externalGateway.Charge(amountInUsd, $"Ref: {reference} ({currency})");
                return Task.FromResult(new PaymentResult
                {
                    Success = result.Status == "succeeded",
                    TransactionId = result.ChargeId
                });
            }
            catch (Exception ex)
            {
                return Task.FromResult(new PaymentResult
                {
                    Success = false,
                    ErrorMessage = ex.Message
                });
            }
        }
    }
}
