using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace employee_management.Model
{
    [Table("departments")]
    public class Department
    {
        [Key]
        public int Id {get;set;}
        [Required]
        [StringLength(255)]
        public string? Name {get;set;}
    }
}