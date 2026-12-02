<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MedicalRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'doctor_id',
        'record_type',
        'clinical_notes',
        'diagnosis',
        'treatment',
        'prescription',
        'allergies',
        'additional_notes',
    ];

    /**
     * Get the patient who owns this medical record.
     */
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * Get the doctor who created this medical record.
     */
    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}

