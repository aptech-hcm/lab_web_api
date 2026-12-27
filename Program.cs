using System.Text;
using Asp.Versioning;
using employee_management.Database;
using employee_management.Interface;
using employee_management.Service;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

//VERSION
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1, 0); // Mặc định là v1.0
    options.AssumeDefaultVersionWhenUnspecified = true; // Không truyền version thì tự hiểu là v1.0
    options.ReportApiVersions = true; // Trả thêm header "api-supported-versions" trong response
    options.ApiVersionReader = new UrlSegmentApiVersionReader(); // Đọc version từ URL
})
.AddMvc()
.AddApiExplorer(options =>
{
    options.GroupNameFormat = "'v'VVV"; // Định dạng tên nhóm: v1, v2
    options.SubstituteApiVersionInUrl = true; // Tự điền số version vào {version:apiVersion} trên Swagger
});

builder.Services.AddTransient<IConfigureOptions<SwaggerGenOptions>, ConfigureSwaggerOptions>();
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        //Description = "Nhập chuỗi JWT Token của bạn vào ô bên dưới (Không cần gõ chữ Bearer)."
    });

    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = []
    });
}

);
builder.Services.AddDbContext<AppDbContext>();
builder.Services.AddHealthChecks().AddDbContextCheck<AppDbContext>();

//JWT
var jwtSettings = builder.Configuration.GetSection("Jwt");
var secretKey = Encoding.UTF8.GetBytes(jwtSettings["Key"]!);

builder.Services.AddAuthentication(options =>
{
   options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
   options.DefaultChallengeScheme =  JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidIssuer = jwtSettings["Issuser"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(secretKey),
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("CanDelete", policy =>
    {
        policy.RequireClaim("Permission", "Employee.Delete");
    });
});

builder.Services.AddStackExchangeRedisCache(options =>
{
   options.Configuration = builder.Configuration.GetConnectionString("Redis");
});

builder.Services.AddCors(options =>
{
   options.AddPolicy("CORS", policy =>
   {
      policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader(); 
   });
});

builder.Services.AddScoped<IDepartment, DepartmentService>();
builder.Services.AddScoped<IEmployee, EmployeeService>();
builder.Services.AddScoped<IAuth, AuthService>();

var app = builder.Build();

// using (var scope = app.Services.CreateScope())
// {
//     var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    
//     DropDatabase(db);
//     CreateDatabase(db);
// }
app.UseCors("CORS");
app.MapControllers();
app.UseAuthentication();
app.UseAuthorization();
app.UseSwagger();
app.UseSwaggerUI(options =>
{
    // Tự động tạo các mục chọn V1, V2... trên giao diện Swagger
    foreach (var description in app.DescribeApiVersions())
    {
        options.SwaggerEndpoint(
            $"/swagger/{description.GroupName}/swagger.json",
            description.GroupName.ToUpperInvariant());
    }
});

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