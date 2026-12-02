<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Doctor extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'hospital_id',
        'department_id',
        'license_number',
        'phone',
        'status',
    ];

    /**
     * Get the user account associated with this doctor.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the hospital where this doctor works.
     */
    public function hospital()
    {
        return $this->belongsTo(Hospital::class);
    }

    /**
     * Get the department where this doctor works.
     */
    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    /**
     * Get the specializations of this doctor.
     */
    public function specializations()
    {
        return $this->belongsToMany(
            Specialization::class,
            'doctor_specialization'
        );
    }

    /**
     * Get consultations requested by this doctor.
     */
    public function requestedConsultations()
    {
        return $this->hasMany(
            Consultation::class,
            'requesting_doctor_id'
        );
    }

    /**
     * Get consultations assigned to this doctor as a specialist.
     */
    public function specialistConsultations()
    {
        return $this->hasMany(
            Consultation::class,
            'specialist_id'
        );
    }

    /**
     * Get medical records created by this doctor.
     */
    public function medicalRecords()
    {
        return $this->hasMany(
            MedicalRecord::class
        );
    }
}

