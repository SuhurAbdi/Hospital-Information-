<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Region extends Model
{
    use HasFactory;

    protected $fillable = [
        'country_id',
        'name',
        'status',
    ];

    /**
     * Get the country that owns this region.
     */
    public function country()
    {
        return $this->belongsTo(Country::class);
    }

    /**
     * Get the hospitals located in this region.
     */
    public function hospitals()
    {
        return $this->hasMany(Hospital::class);
    }
}

