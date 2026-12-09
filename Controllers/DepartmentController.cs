using employee_management.DTO;
using employee_management.Exceptions;
using employee_management.Interface;
using Microsoft.AspNetCore.Mvc;

namespace employee_management.Controller
{
    [ApiController]
    [Route("/api/departments")]
    public class DepartmentController : ControllerBase
    {
        private readonly IDepartment _service;
        public DepartmentController(IDepartment service)
        {
            _service = service;
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] DepartmentRequest request)
        {
            try
            {
                var resp = await _service.Insert(request);
                return Created("", resp);
            }
            catch (ConflictException err)
            {
                return Conflict(new {message = err.Message});
            }
           
        }
    }
}