using employee_management.Database;
using employee_management.Interface;
using employee_management.Service;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddDbContext<AppDbContext>();
builder.Services.AddHealthChecks().AddDbContextCheck<AppDbContext>();
builder.Services.AddScoped<IDepartment, DepartmentService>();
builder.Services.AddScoped<IEmployee, EmployeeService>();

var app = builder.Build();

// using (var scope = app.Services.CreateScope())
// {
//     var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    
//     DropDatabase(db);
//     CreateDatabase(db);
// }

app.MapControllers();
app.UseSwagger();
app.UseSwaggerUI();

app.MapHealthChecks("/health");

app.Run();

// static void CreateDatabase(AppDbContext appDb)
// {
//     var result = appDb.Database.EnsureCreated();
//     if (result)
//     {
//         Console.WriteLine($"Tao db thanh cong!");
//     }else
//     {
//         Console.WriteLine($"Tao db that bai!");
//     }
// }
// static void DropDatabase(AppDbContext appDb)
// {
//     var result = appDb.Database.EnsureDeleted();
//     if (result)
//     {
//         Console.WriteLine($"Xoa db thanh cong!");
//     }else
//     {
//         Console.WriteLine($"Xoa db that bai!");
//     }
// }