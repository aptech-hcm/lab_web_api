using employee_management.DTO;
using employee_management.Exceptions;
using employee_management.Interface;
using Microsoft.AspNetCore.Mvc;

namespace employee_management.Controller
{
    [ApiController]
    [Route("/api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IAuth _service;
        public AuthController(IAuth service)
        {
            _service = service;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            try
            {
                var resp = await _service.Insert(request);
                return Created("", new ApiResponse<RegisterResponse>
                {
                    Success = true,
                    Message = "Đăng ký thành công!",
                    Data = resp
                });
            }
            catch (ConflictException err)
            {
                return Conflict(new ApiResponse<RegisterResponse>
                {
                    Success = false,
                    Message = err.Message,
                });
            }
            catch (Exception err)
            {
                return StatusCode(500, new ApiResponse<RegisterResponse>
                {
                    Success = false,
                    Message = err.Message,
                });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                var resp = await _service.Login(request);
                return Ok(resp);
            }
            catch (ConflictException err)
            {
                return Conflict(new {message = err.Message});
            }
            catch (Exception err)
            {
                return StatusCode(500, new {message = err.Message});
            }
        }
    }
}