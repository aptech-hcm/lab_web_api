using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace employee_management.DTO.V1
{
    public record EmployeeRequestV1(
        [Required(ErrorMessage = "Họ tên không rỗng!")]
        [StringLength(255)]
        string FullName,

        [Required(ErrorMessage = "Email không rỗng!")]
        [EmailAddress(ErrorMessage = "Email không hợp lệ!")]
        [StringLength(255)]
        string Email,

        [Range(0, double.MaxValue, ErrorMessage = "Lương không được âm!")]
        decimal Salary,

        [Range(1, int.MaxValue, ErrorMessage = "Phòng ban không hợp lệ!")]
        int DepartId
    );

    public record EmployeeResponseV1(
        int Id,
        string FullName,
        string Email,
        decimal Salary,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        string? DepartmentName
    );
}