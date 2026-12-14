using employee_management.Model;
using Microsoft.EntityFrameworkCore;

namespace employee_management.Database
{
    public class AppDbContext : DbContext
   {
        private readonly IConfiguration _config;
        public AppDbContext(IConfiguration config)
        {
            _config = config;
        }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            base.OnConfiguring(optionsBuilder);
            optionsBuilder.UseSqlServer(_config.GetConnectionString("Default"));
        }

        public DbSet<Employee>Employees {get; set;}
        public DbSet<Department>Departments {get; set;}
        public DbSet<User>Users {get; set;}
   }    
}