using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace employee_management.DTO.V2
{
    public record EmployeeRequestV2(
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

    public record EmployeeResponseV2(
        int Id,
        string FullName,
        string Email,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        string? DepartmentName
    );
}