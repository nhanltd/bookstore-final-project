using BookStore.Shared;
using InventoryService.Patterns.Adapter;

var builder = WebApplication.CreateBuilder(args);

// Add DbContext
builder.Services.AddDbContext<BookStoreDbContext>();

// Register the Adapter Pattern components in DI
builder.Services.AddTransient<IPaymentService, PaymentGatewayAdapter>();

// Enable CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

builder.Services.AddControllers();

var app = builder.Build();

app.UseCors("AllowReact");

app.UseAuthorization();

app.MapControllers();

// Run on Port 5003
app.Run("http://localhost:5003");
