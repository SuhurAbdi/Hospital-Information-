<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyCase;
use App\Models\Patient;
use Illuminate\Http\Request;

class EmergencyCaseController extends Controller
{
    /**
     * Get active emergency cases.
     * Admin can view cases across hospitals.
     * Other permitted users are restricted to their hospital.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $query = EmergencyCase::query()
            ->with('patient', 'hospital', 'creator');

        if ($user->role === 'admin') {
            return response()->json(
                $query->orderBy('created_at', 'desc')->get()
            );
        }

        $doctor = $user->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        return response()->json(
            $query->where('hospital_id', $doctor->hospital_id)
                ->orderBy('created_at', 'desc')
                ->get()
        );
    }

    /**
     * Create a new emergency case.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'priority' => 'sometimes|string|in:emergency,critical,urgent',
            'description' => 'required|string',
            'attachment' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
        ]);

        $patient = Patient::findOrFail($request->patient_id);

        // Admin must explicitly select the patient's hospital.
        if ($user->role === 'admin') {
            $request->validate([
                'hospital_id' => 'required|integer|exists:hospitals,id',
            ]);

            if ((int) $patient->hospital_id !== (int) $request->hospital_id) {
                return response()->json([
                    'message' => 'The selected patient does not belong to the selected hospital.',
                ], 422);
            }

            $hospitalId = $patient->hospital_id;
        } else {
            $doctor = $user->doctor;

            if (!$doctor) {
                return response()->json([
                    'message' => 'Doctor profile not found.',
                ], 403);
            }

            if ((int) $patient->hospital_id !== (int) $doctor->hospital_id) {
                return response()->json([
                    'message' => 'Unauthorized to create an emergency case for this patient.',
                ], 403);
            }

            $hospitalId = $doctor->hospital_id;
        }

        $attachmentPath = null;

        if ($request->hasFile('attachment')) {
            $attachmentPath = $request->file('attachment')->store(
                'emergency-attachments',
                'public'
            );
        }

        $emergencyCase = EmergencyCase::create([
            'patient_id' => $patient->id,
            'hospital_id' => $hospitalId,
            'created_by' => $user->id,
            'priority' => $request->priority ?? 'emergency',
            'status' => 'active',
            'description' => $request->description,
            'attachment' => $attachmentPath,
        ]);

        return response()->json([
            'message' => 'Emergency case created successfully.',
            'emergency_case' => $emergencyCase->load(
                'patient',
                'hospital',
                'creator'
            ),
        ], 201);
    }

    /**
     * Show one emergency case.
     */
    public function show(Request $request, EmergencyCase $emergencyCase)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            $doctor = $user->doctor;

            if (!$doctor) {
                return response()->json([
                    'message' => 'Doctor profile not found.',
                ], 403);
            }

            if ((int) $emergencyCase->hospital_id !== (int) $doctor->hospital_id) {
                return response()->json([
                    'message' => 'Unauthorized to access this emergency case.',
                ], 403);
            }
        }

        return response()->json(
            $emergencyCase->load('patient', 'hospital', 'creator')
        );
    }

    /**
     * Update an emergency case.
     */
    public function update(Request $request, EmergencyCase $emergencyCase)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            $doctor = $user->doctor;

            if (!$doctor) {
                return response()->json([
                    'message' => 'Doctor profile not found.',
                ], 403);
            }

            if ((int) $emergencyCase->hospital_id !== (int) $doctor->hospital_id) {
                return response()->json([
                    'message' => 'Unauthorized to update this emergency case.',
                ], 403);
            }
        }

        $request->validate([
            'priority' => 'sometimes|string|in:emergency,critical,urgent',
            'status' => 'sometimes|string|in:active,acknowledged,resolved',
            'description' => 'sometimes|required|string',
            'acknowledged_at' => 'nullable|date',
            'resolved_at' => 'nullable|date',
        ]);

        $emergencyCase->update(
            $request->only([
                'priority',
                'status',
                'description',
                'acknowledged_at',
                'resolved_at',
            ])
        );

        return response()->json([
            'message' => 'Emergency case updated successfully.',
            'emergency_case' => $emergencyCase->load(
                'patient',
                'hospital',
                'creator'
            ),
        ]);
    }

    /**
     * Soft-delete an emergency case.
     */
    public function destroy(Request $request, EmergencyCase $emergencyCase)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            $doctor = $user->doctor;

            if (!$doctor) {
                return response()->json([
                    'message' => 'Doctor profile not found.',
                ], 403);
            }

            if ((int) $emergencyCase->hospital_id !== (int) $doctor->hospital_id) {
                return response()->json([
                    'message' => 'Unauthorized to delete this emergency case.',
                ], 403);
            }
        }

        $emergencyCase->delete();

        return response()->json([
            'message' => 'Emergency case deleted successfully.',
        ]);
    }

    /**
     * Restore a soft-deleted emergency case.
     */
    public function restore(Request $request, $id)
    {
        $user = $request->user();

        $emergencyCase = EmergencyCase::onlyTrashed()->findOrFail($id);

        if ($user->role !== 'admin') {
            $doctor = $user->doctor;

            if (!$doctor) {
                return response()->json([
                    'message' => 'Doctor profile not found.',
                ], 403);
            }

            if ((int) $emergencyCase->hospital_id !== (int) $doctor->hospital_id) {
                return response()->json([
                    'message' => 'Unauthorized to restore this emergency case.',
                ], 403);
            }
        }

        $emergencyCase->restore();

        return response()->json([
            'message' => 'Emergency case restored successfully.',
            'emergency_case' => $emergencyCase->load(
                'patient',
                'hospital',
                'creator'
            ),
        ]);
    }

    /**
     * Get deleted emergency cases.
     */
    public function deleted(Request $request)
    {
        $user = $request->user();

        $query = EmergencyCase::onlyTrashed()
            ->with('patient', 'hospital', 'creator');

        if ($user->role === 'admin') {
            return response()->json(
                $query->orderBy('deleted_at', 'desc')->get()
            );
        }

        $doctor = $user->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        return response()->json(
            $query->where('hospital_id', $doctor->hospital_id)
                ->orderBy('deleted_at', 'desc')
                ->get()
        );
    }
}
