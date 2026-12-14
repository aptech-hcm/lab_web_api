using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace employee_management.Model
{
    [Table("users")]
    public class User
    {
        [Key]
        public int Id {get;set;}
        [Required]
        [StringLength(255)]
        public string? Email {get;set;}
        [Required]
        [StringLength(255)]
        public string? HashPassword {get;set;}
        public string? Role {get;set;}
    }
}