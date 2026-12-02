<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    /**
     * Get patients.
     * Admin can access all hospitals.
     * Other permitted roles are restricted to their hospital.
     */
    
public function index(Request $request)
{
    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.',
        ], 401);
    }

    $query = Patient::with('hospital');

    // Administrators can view patients across hospitals.
    if ($user->role === 'admin') {
        return response()->json($query->get());
    }

    // Doctors, specialists, nurses, and receptionists
    // must have an authorized hospital assignment.
    $doctor = $user->doctor;

    if (!$doctor || !$doctor->hospital_id) {
        return response()->json([
            'message' => 'Your account does not have an assigned hospital profile.',
        ], 403);
    }

    $query->where('hospital_id', $doctor->hospital_id);

    return response()->json($query->get());
}


    /**
     * Create a patient.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'hospital_id' => 'required_if:role,admin|integer|exists:hospitals,id',
            'patient_number' => 'required|string|max:255|unique:patients,patient_number',
            'name' => 'required|string|max:255',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|string|max:50',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:50',
            'status' => 'sometimes|string|max:50',
        ]);

        if ($user->role === 'admin') {
            $hospitalId = $request->input('hospital_id');
        } else {
            $doctor = $user->doctor;

            if (!$doctor) {
                return response()->json([
                    'message' => 'Doctor profile not found.',
                ], 403);
            }

            $hospitalId = $doctor->hospital_id;
        }

        if (!$hospitalId) {
            return response()->json([
                'message' => 'A hospital must be selected.',
            ], 422);
        }

        $patient = Patient::create([
            'hospital_id' => $hospitalId,
            'patient_number' => $request->patient_number,
            'name' => $request->name,
            'date_of_birth' => $request->date_of_birth,
            'gender' => $request->gender,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'emergency_contact_name' => $request->emergency_contact_name,
            'emergency_contact_phone' => $request->emergency_contact_phone,
            'status' => $request->status ?? 'active',
        ]);

        return response()->json([
            'message' => 'Patient created successfully',
            'patient' => $patient->load('hospital'),
        ], 201);
    }

    /**
     * Show one patient.
     */
    public function show(Request $request, Patient $patient)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            $doctor = $user->doctor;

            if (
                !$doctor ||
                (int) $patient->hospital_id !== (int) $doctor->hospital_id
            ) {
                return response()->json([
                    'message' => 'Unauthorized to access this patient.',
                ], 403);
            }
        }

        return response()->json(
            $patient->load(
                'hospital',
                'medicalRecords',
                'consultations',
                'emergencyCases'
            )
        );
    }

    /**
     * Update a patient.
     */
    public function update(Request $request, Patient $patient)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            $doctor = $user->doctor;

            if (
                !$doctor ||
                (int) $patient->hospital_id !== (int) $doctor->hospital_id
            ) {
                return response()->json([
                    'message' => 'Unauthorized to update this patient.',
                ], 403);
            }
        }

        $request->validate([
            'patient_number' => 'sometimes|required|string|max:255|unique:patients,patient_number,' . $patient->id,
            'name' => 'sometimes|required|string|max:255',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|string|max:50',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:50',
            'status' => 'sometimes|string|max:50',
        ]);

        $patient->update($request->only([
            'patient_number',
            'name',
            'date_of_birth',
            'gender',
            'phone',
            'email',
            'address',
            'emergency_contact_name',
            'emergency_contact_phone',
            'status',
        ]));

        return response()->json([
            'message' => 'Patient updated successfully',
            'patient' => $patient->load('hospital'),
        ]);
    }

    /**
     * Delete a patient.
     */
    public function destroy(Request $request, Patient $patient)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            $doctor = $user->doctor;

            if (
                !$doctor ||
                (int) $patient->hospital_id !== (int) $doctor->hospital_id
            ) {
                return response()->json([
                    'message' => 'Unauthorized to delete this patient.',
                ], 403);
            }
        }

        $patient->delete();

        return response()->json([
            'message' => 'Patient deleted successfully',
        ]);
    }
}
