using System.ComponentModel.DataAnnotations;

namespace employee_management.DTO
{
    public record DepartmentRequest(
        [Required(ErrorMessage = "Tên không rỗng!")]
        [StringLength(255)]
        string Name
    );

    public record DepartmentResponse(
        string Name
    );
}