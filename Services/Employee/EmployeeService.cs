using employee_management.Database;
using employee_management.DTO;
using employee_management.DTO.V1;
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

        public async Task<EmployeeResponseV1> Insert(EmployeeRequestV1 request)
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

            return new EmployeeResponseV1(
                employee.Id,
                employee.FullName,
                employee.Email,
                employee.Salary,
                null
            );
        }

        public async Task<Employee> FindById(int Id)
        {
            var employee = await _appDb.Employees.Include(e => e.Department).
                Where( e => e.Id == Id).FirstOrDefaultAsync();
            if (employee is null)
            {
                throw new NotFoundException("Nhân viên không tồn tại!");
            }

            return employee;
        }

        public async Task<List<EmployeeResponseV1>> FindAll(string? name)
        {
            var employees = new List<EmployeeResponseV1>();

            var query = _appDb.Employees.Include(e => e.Department).AsNoTracking();
            if (name is not null)
            {
                query = query.Where(e => e.FullName!.Contains(name));
            }

            foreach (var employee in await query.ToListAsync())
            {
                var item = new EmployeeResponseV1(
                    employee.Id,
                    employee.FullName!,
                    employee.Email!,
                    employee.Salary,
                    employee.Department!.Name
                );

                employees.Add(item);
            }

            return employees;
        }
    }
}