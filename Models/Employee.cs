using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace employee_management.Model
{
    [Table("employees")]
    public class Employee
    {
        [Key]
        public int Id {get;set;}
        [Required]
        [StringLength(255)]
        public string? FullName {get;set;}
        [Required]
        [StringLength(255)]
        public string? Email {get;set;}
        public decimal Salary {get;set;}
        public int DepartId {get;set;}
        [ForeignKey(nameof(DepartId))]
        public Department? Department {get; set;}
    }
}