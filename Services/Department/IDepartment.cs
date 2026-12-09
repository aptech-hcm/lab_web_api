using employee_management.DTO;

namespace employee_management.Interface
{
    public interface IDepartment
    {
        Task<DepartmentResponse> Insert(DepartmentRequest request);
        // Task<DepartmentResponse> GetAll(DepartmentRequest request);
    }
}