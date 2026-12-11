using employee_management.DTO;

namespace employee_management.Interface
{
    public interface IEmployee
    {
        Task<EmployeeResponse> Insert(EmployeeRequest request);
        Task<EmployeeResponse> FindById(int Id);
        Task<List<EmployeeResponse>> FindAll(string? name);
        // Task<DepartmentResponse> GetAll(DepartmentRequest request);
    }
}