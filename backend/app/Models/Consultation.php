<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Consultation extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'requesting_doctor_id',
        'specialist_id',
        'priority',
        'status',
        'question',
        'response',
        'responded_at',
    ];

    protected $casts = [
        'responded_at' => 'datetime',
    ];

    /**
     * Get the patient involved in this consultation.
     */
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * Get the doctor who requested the consultation.
     */
    public function requestingDoctor()
    {
        return $this->belongsTo(
            Doctor::class,
            'requesting_doctor_id'
        );
    }

    /**
     * Get the specialist assigned to the consultation.
     */
    public function specialist()
    {
        return $this->belongsTo(
            Doctor::class,
            'specialist_id'
        );
    }

    /**
     * Get the messages exchanged in this consultation.
     */
    public function messages()
    {
        return $this->hasMany(
            ConsultationMessage::class
        );
    }
}

