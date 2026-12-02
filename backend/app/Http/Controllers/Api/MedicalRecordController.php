<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalRecord;
use Illuminate\Http\Request;

class MedicalRecordController extends Controller
{
 
public function index(Request $request)
{
    $user = $request->user();

    // Admin can view all medical records.
    if ($user->role === 'admin') {
        return response()->json(
            MedicalRecord::with('patient', 'doctor')->get()
        );
    }

    // Other permitted roles must have a doctor profile.
    $doctor = $user->doctor;

    if (!$doctor) {
        return response()->json([
            'message' => 'Doctor profile not found.',
        ], 403);
    }

    // Doctors and specialists see records they are authorized to access.
    $medicalRecords = MedicalRecord::where(function ($query) use ($doctor) {
        $query->where('doctor_id', $doctor->id)
            ->orWhereHas('patient.consultations', function ($query) use ($doctor) {
                $query->where('requesting_doctor_id', $doctor->id)
                    ->orWhere('specialist_id', $doctor->id);
            });
    })
    ->with('patient', 'doctor')
    ->get();

    return response()->json($medicalRecords);
}


    public function store(Request $request)
{
    $request->validate([
        'patient_id' => 'required|exists:patients,id',
        'record_type' => 'required|string|max:255',
        'clinical_notes' => 'nullable|string',
        'diagnosis' => 'nullable|string',
        'treatment' => 'nullable|string',
        'prescription' => 'nullable|string',
        'allergies' => 'nullable|string',
        'additional_notes' => 'nullable|string',
    ]);

    $doctor = $request->user()->doctor;

    if (!$doctor) {
        return response()->json([
            'message' => 'Doctor profile not found.',
        ], 403);
    }

    $medicalRecord = MedicalRecord::create([
        'patient_id' => $request->patient_id,
        'doctor_id' => $doctor->id,
        'record_type' => $request->record_type,
        'clinical_notes' => $request->clinical_notes,
        'diagnosis' => $request->diagnosis,
        'treatment' => $request->treatment,
        'prescription' => $request->prescription,
        'allergies' => $request->allergies,
        'additional_notes' => $request->additional_notes,
    ]);

    return response()->json([
        'message' => 'Medical record created successfully',
        'medical_record' => $medicalRecord->load('patient', 'doctor'),
    ], 201);
}
public function show(Request $request, MedicalRecord $medicalRecord)
{
    $doctor = $request->user()->doctor;

    if (!$doctor) {
        return response()->json([
            'message' => 'Doctor profile not found.',
        ], 403);
    }

    $hasAccess =
        $medicalRecord->doctor_id === $doctor->id ||
        $medicalRecord->patient->consultations()
            ->where(function ($query) use ($doctor) {
                $query->where('requesting_doctor_id', $doctor->id)
                    ->orWhere('specialist_id', $doctor->id);
            })
            ->exists();

    if (!$hasAccess) {
        return response()->json([
            'message' => 'Unauthorized to access this medical record.',
        ], 403);
    }

    return response()->json(
        $medicalRecord->load('patient', 'doctor')
    );
}
    public function update(Request $request, MedicalRecord $medicalRecord)
{
    $doctor = $request->user()->doctor;

    if (!$doctor) {
        return response()->json([
            'message' => 'Doctor profile not found.',
        ], 403);
    }

    if ($medicalRecord->doctor_id !== $doctor->id) {
        return response()->json([
            'message' => 'Unauthorized to update this medical record.',
        ], 403);
    }

    $request->validate([
        'patient_id' => 'sometimes|required|exists:patients,id',
        'record_type' => 'sometimes|required|string|max:255',
        'clinical_notes' => 'nullable|string',
        'diagnosis' => 'nullable|string',
        'treatment' => 'nullable|string',
        'prescription' => 'nullable|string',
        'allergies' => 'nullable|string',
        'additional_notes' => 'nullable|string',
    ]);

    $medicalRecord->update($request->only([
        'patient_id',
        'record_type',
        'clinical_notes',
        'diagnosis',
        'treatment',
        'prescription',
        'allergies',
        'additional_notes'
    ]));

    return response()->json([
        'message' => 'Medical record updated successfully',
        'medical_record' => $medicalRecord->load('patient', 'doctor'),
    ]);
}

    public function destroy(Request $request, MedicalRecord $medicalRecord)
{
    $doctor = $request->user()->doctor;

    if (!$doctor) {
        return response()->json([
            'message' => 'Doctor profile not found.',
        ], 403);
    }

    if ($medicalRecord->doctor_id !== $doctor->id) {
        return response()->json([
            'message' => 'Unauthorized to delete this medical record.',
        ], 403);
    }

    $medicalRecord->delete();

    return response()->json([
        'message' => 'Medical record deleted successfully',
    ]);
}
}