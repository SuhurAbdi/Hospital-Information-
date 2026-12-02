<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Specialization extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'status',
    ];

    /**
     * Get the doctors who have this specialization.
     */
    public function doctors()
    {
        return $this->belongsToMany(
            Doctor::class,
            'doctor_specialization'
        );
    }
}
