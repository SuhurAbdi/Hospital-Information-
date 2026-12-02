<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    use HasFactory;

    protected $fillable = [
        'hospital_id',
        'name',
        'code',
        'description',
        'status',
    ];

    /**
     * Get the hospital that this department belongs to.
     */
    public function hospital()
    {
        return $this->belongsTo(Hospital::class);
    }

    /**
     * Get the doctors working in this department.
     */
    public function doctors()
    {
        return $this->hasMany(Doctor::class);
    }
}

