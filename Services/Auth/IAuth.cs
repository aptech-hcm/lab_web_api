using employee_management.DTO;

namespace employee_management.Interface
{
    public interface IAuth
    {
        Task<RegisterResponse> Insert(RegisterRequest request);
        Task<LoginResponse> Login (LoginRequest request);
    }
}