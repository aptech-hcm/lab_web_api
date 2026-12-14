using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using employee_management.Database;
using employee_management.DTO;
using employee_management.Exceptions;
using employee_management.Interface;
using employee_management.Model;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace employee_management.Service
{
    public class AuthService : IAuth
    {
        private readonly AppDbContext _appDb;
        private readonly IConfiguration _config;
        public AuthService(AppDbContext appDb, IConfiguration config)
        {
            _appDb = appDb;
            _config = config;
        }

        public async Task<RegisterResponse> Insert(RegisterRequest request)
        {
            var exists = await _appDb.Users.AnyAsync(u => u.Email == request.Email);
            if (exists)
            {
                throw new ConflictException("Email đã tồn tại!");
            }

            var user = new User
            {
                Email = request.Email,
                Role = "User"
            };

            var hasher = new PasswordHasher<User>();

            user.HashPassword = hasher.HashPassword(user, request.Password);

            _appDb.Add(user);
            await _appDb.SaveChangesAsync();

            return new RegisterResponse(user.Id, user.Email);
        }

        public async Task<LoginResponse> Login (LoginRequest request)
        {
            var user = await _appDb.Users.
                Where( u => u.Email == request.Email).FirstOrDefaultAsync();
            if (user is null)
            {
                throw new NotFoundException("Email hoặc password không đúng!");
            }

            var hasher = new PasswordHasher<User>();

            var result = hasher.VerifyHashedPassword(user, user.HashPassword!, request.Password);
            if (result != PasswordVerificationResult.Success)
            {
                throw new NotFoundException("Email hoặc password không đúng!");
            }

            return new LoginResponse(GenerateToken(user));
        }

        private string GenerateToken(User user)
        {
            var jwtSettings = _config.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email!),
                new Claim(ClaimTypes.Role, user.Role!),
                new Claim("Permission", "Employee.Delete")
            };

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuser"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(double.Parse(jwtSettings["ExpireMinutes"]!)),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}