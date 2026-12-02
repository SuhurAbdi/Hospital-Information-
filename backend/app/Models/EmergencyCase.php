<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class EmergencyCase extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'patient_id',
        'hospital_id',
        'created_by',
        'priority',
        'status',
        'description',
        'acknowledged_at',
        'resolved_at',
        'attachment',
    ];

    protected $casts = [
        'acknowledged_at' => 'datetime',
        'resolved_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get the patient involved in this emergency case.
     */
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * Get the hospital handling this emergency case.
     */
    public function hospital()
    {
        return $this->belongsTo(Hospital::class);
    }

    /**
     * Get the user who created this emergency case.
     */
    public function creator()
    {
        return $this->belongsTo(
            User::class,
            'created_by'
        );
    }
}