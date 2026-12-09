using employee_management.Database;
using employee_management.DTO;
using employee_management.Exceptions;
using employee_management.Interface;
using employee_management.Model;
using Microsoft.EntityFrameworkCore;

namespace employee_management.Service
{
    public class EmployeeService : IEmployee
    {
        private readonly AppDbContext _appDb;
        public EmployeeService(AppDbContext appDb)
        {
            _appDb = appDb;
        }

        public async Task<EmployeeResponse> Insert(EmployeeRequest request)
        {
            
            var exists = await _appDb.Employees.AnyAsync(e => e.Email == request.Email);
            if (exists)
            {
                throw new ConflictException("Người dùng đã tồn tại!");
            }

            var employee = new Employee
            {
                FullName = request.FullName,
                Email = request.Email,
                DepartId = request.DepartId,
                Salary = request.Salary
            };

            _appDb.Add(employee);
            await _appDb.SaveChangesAsync();

            return new EmployeeResponse(
                employee.Id,
                employee.FullName,
                employee.Email,
                employee.Salary,
                null
            );
        }

        // public  Task<DepartmentResponse> GetAll(DepartmentRequest request)
        // {
        //     return;
        // }
    }
}