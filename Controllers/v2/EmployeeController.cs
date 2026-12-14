using Asp.Versioning;
using employee_management.DTO.V1;
using employee_management.DTO.V2;
using employee_management.Exceptions;
using employee_management.Interface;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace employee_management.Controller.V2
{
    [ApiController]
    [ApiVersion("2.0")]
    [Route("/api/v{version:apiVersion}/employees")]
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployee _service;
        public EmployeeController(IEmployee service)
        {
            _service = service;
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] EmployeeRequestV1 request)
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
        [Authorize(Roles = "Admin, User")]
        public async Task<IActionResult> GetEmployee([FromRoute] int id)
        {
            Console.WriteLine("test");
            try
            {
                var resp = await _service.FindById(id);
                return Ok(new EmployeeResponseV2(resp.Id, resp.FullName!, resp.Email!, resp.Department!.Name));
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

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin", Policy = "CanDelete")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            // var resp = await _service.FindAll(name);
            return Ok();
        } 
    }
}