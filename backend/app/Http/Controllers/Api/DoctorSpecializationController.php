<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Specialization;
use Illuminate\Http\Request;

class DoctorSpecializationController extends Controller
{
    public function store(Request $request, Doctor $doctor)
    {
        $request->validate([
            'specialization_id' => 'required|exists:specializations,id',
        ]);

        $specialization = Specialization::findOrFail(
            $request->specialization_id
        );

        $doctor->specializations()->syncWithoutDetaching([
            $specialization->id
        ]);

        return response()->json([
            'message' => 'Specialization assigned to doctor successfully',
            'doctor' => $doctor->load('user', 'specializations'),
        ]);
    }

    public function destroy(Doctor $doctor, Specialization $specialization)
    {
        $doctor->specializations()->detach($specialization->id);

        return response()->json([
            'message' => 'Specialization removed from doctor successfully',
            'doctor' => $doctor->load('user', 'specializations'),
        ]);
    }
}