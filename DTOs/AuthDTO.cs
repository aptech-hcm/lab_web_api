using System.ComponentModel.DataAnnotations;

namespace employee_management.DTO
{
    public record RegisterRequest(
        [Required(ErrorMessage = "Email không rỗng!")]
        [StringLength(255)]
        [EmailAddress]
        string Email,
        [Required(ErrorMessage = "Password không rỗng!")]
        [StringLength(255)]
        string Password
    );

    public record RegisterResponse(
        int Id,
        string Email
    );

    public record LoginRequest(
        [Required(ErrorMessage = "Email không rỗng!")]
        [StringLength(255)]
        [EmailAddress]
        string Email,
        [Required(ErrorMessage = "Password không rỗng!")]
        [StringLength(255)]
        string Password
    );

    public record LoginResponse(
        string Token
    );
}