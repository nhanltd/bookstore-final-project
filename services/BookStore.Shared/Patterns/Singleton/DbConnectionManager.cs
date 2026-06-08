using System;

namespace BookStore.Shared.Patterns.Singleton
{
    public sealed class DbConnectionManager
    {
        private static readonly Lazy<DbConnectionManager> _instance = 
            new Lazy<DbConnectionManager>(() => new DbConnectionManager());

        // Default local SQL Server Express connection string
        public string ConnectionString { get; set; } = "Server=localhost\\SQLEXPRESS;Database=BookStore;Trusted_Connection=True;TrustServerCertificate=True;";

        private DbConnectionManager()
        {
        }

        public static DbConnectionManager Instance => _instance.Value;
    }
}
