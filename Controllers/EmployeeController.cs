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
        public IActionResult GetDetail([FromRoute] int id)
        {
            return Ok();
        }

        [HttpGet()]
        public IActionResult GetAll([FromQuery] string name, string orderBy)
        {
            return Ok();
        } 
    }
}