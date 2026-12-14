using employee_management.DTO;
using employee_management.DTO.V1;
using employee_management.Model;

namespace employee_management.Interface
{
    public interface IEmployee
    {
        Task<EmployeeResponseV1> Insert(EmployeeRequestV1 request);
        Task<Employee> FindById(int Id);
        Task<List<EmployeeResponseV1>> FindAll(string? name);
        // Task<DepartmentResponse> GetAll(DepartmentRequest request);
    }
}