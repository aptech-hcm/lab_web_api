using employee_management.DTO;

namespace employee_management.Interface
{
    public interface IEmployee
    {
        Task<EmployeeResponse> Insert(EmployeeRequest request);
        // Task<DepartmentResponse> GetAll(DepartmentRequest request);
    }
}