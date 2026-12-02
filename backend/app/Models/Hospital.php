<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Hospital extends Model
{
    use HasFactory;

    protected $fillable = [
        'region_id',
        'name',
        'code',
        'address',
        'phone',
        'email',
        'status',
    ];

    /**
     * Get the region that this hospital belongs to.
     */
    public function region()
    {
        return $this->belongsTo(Region::class);
    }

    /**
     * Get the departments in this hospital.
     */
    public function departments()
    {
        return $this->hasMany(Department::class);
    }

    /**
     * Get the doctors working at this hospital.
     */
    public function doctors()
    {
        return $this->hasMany(Doctor::class);
    }

    /**
     * Get the patients registered at this hospital.
     */
    public function patients()
    {
        return $this->hasMany(Patient::class);
    }

    /**
     * Get the emergency cases handled by this hospital.
     */
    public function emergencyCases()
    {
        return $this->hasMany(EmergencyCase::class);
    }
}

