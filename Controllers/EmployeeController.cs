using employee_management.DTO;
using employee_management.Exceptions;
using employee_management.Interface;
using Microsoft.AspNetCore.Mvc;

namespace employee_management.Controller
{
    [ApiController]
    [Route("/api/employees")]
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployee _service;
        public EmployeeController(IEmployee service)
        {
            _service = service;
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] EmployeeRequest request)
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
            catch (Exception err)
            {
                return StatusCode(500, new {message = err.Message});
            }
        }
        
        [HttpGet("{id}")]
        public async Task<IActionResult> GetEmployee([FromRoute] int id)
        {
            try
            {
                var resp = await _service.FindById(id);
                return Ok(resp);
            }
            catch (NotFoundException err)
            {
               return NotFound(new {message = err.Message});
            }
        }

        [HttpGet()]
        public async Task<IActionResult> GetAll([FromQuery] string? name)
        {
            var resp = await _service.FindAll(name);
            return Ok(resp);
        } 
    }
}