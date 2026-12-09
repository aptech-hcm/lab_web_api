using employee_management.Database;
using employee_management.DTO;
using employee_management.Exceptions;
using employee_management.Interface;
using employee_management.Model;
using Microsoft.EntityFrameworkCore;

namespace employee_management.Service
{
    public class DepartmentService : IDepartment
    {
        private readonly AppDbContext _appDb;
        public DepartmentService(AppDbContext appDb)
        {
            _appDb = appDb;
        }

        public async Task<DepartmentResponse> Insert(DepartmentRequest request)
        {
            var exists = await _appDb.Departments.AnyAsync(d => d.Name == request.Name);
            if (exists)
            {
                throw new ConflictException("Tên phòng ban đã tồn tại!");
            }

            var department = new Department
            {
                Name = request.Name
            };

            _appDb.Add(department);
            await _appDb.SaveChangesAsync();

            return new DepartmentResponse(department.Name);
        }

        // public  Task<DepartmentResponse> GetAll(DepartmentRequest request)
        // {
        //     return;
        // }
    }
}