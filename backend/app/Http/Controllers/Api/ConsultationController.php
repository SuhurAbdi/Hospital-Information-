<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Consultation;
use Illuminate\Http\Request;
use App\Notifications\ConsultationAssigned;

class ConsultationController extends Controller
{
   
public function index(Request $request)
{
    $user = $request->user();

    $query = Consultation::with(
        'patient',
        'requestingDoctor.user',
        'specialist.user',
        'messages.sender'
    );

    // Admin can view consultations across all hospitals.
    if ($user->role === 'admin') {
        return response()->json($query->get());
    }

    // Other permitted users must have a doctor profile.
    $doctor = $user->doctor;

    if (!$doctor) {
        return response()->json([
            'message' => 'Doctor profile not found.',
        ], 403);
    }

    // Doctors and specialists see consultations assigned to them
    // or requested by them.
    $query->where(function ($query) use ($doctor) {
        $query->where('requesting_doctor_id', $doctor->id)
              ->orWhere('specialist_id', $doctor->id);
    });

    return response()->json($query->get());
}

    public function store(Request $request)
    {
        $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'specialist_id' => 'nullable|exists:doctors,id',
            'priority' => 'sometimes|string|in:normal,urgent,emergency',
            'question' => 'required|string',
        ]);

        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        $consultation = Consultation::create([
            'patient_id' => $request->patient_id,
            'requesting_doctor_id' => $doctor->id,
            'specialist_id' => $request->specialist_id,
            'priority' => $request->priority ?? 'normal',
            'status' => 'pending',
            'question' => $request->question,
        ]);

        // Send notification to the assigned specialist
        if ($consultation->specialist_id) {
            $specialist = $consultation->specialist;

            if ($specialist && $specialist->user) {
                $specialist->user->notify(
                    new ConsultationAssigned($consultation)
                );
            }
        }

        return response()->json([
            'message' => 'Consultation created successfully',
            'consultation' => $consultation->load(
                'patient',
                'requestingDoctor.user',
                'specialist.user',
                'messages.sender'
            ),
        ], 201);
    }

    public function show(Request $request, Consultation $consultation)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        if (
            $consultation->requesting_doctor_id !== $doctor->id &&
            $consultation->specialist_id !== $doctor->id
        ) {
            return response()->json([
                'message' => 'Unauthorized to access this consultation.',
            ], 403);
        }

        return response()->json(
            $consultation->load(
                'patient',
                'requestingDoctor.user',
                'specialist.user',
                'messages.sender'
            )
        );
    }

    public function update(Request $request, Consultation $consultation)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        if (
            $consultation->requesting_doctor_id !== $doctor->id &&
            $consultation->specialist_id !== $doctor->id
        ) {
            return response()->json([
                'message' => 'Unauthorized to update this consultation.',
            ], 403);
        }

        $request->validate([
            'specialist_id' => 'nullable|exists:doctors,id',
            'priority' => 'sometimes|string|in:normal,urgent,emergency',
            'status' => 'sometimes|string|in:pending,in_progress,responded,closed',
            'question' => 'sometimes|required|string',
            'response' => 'nullable|string',
        ]);

        $consultation->update($request->only([
            'specialist_id',
            'priority',
            'status',
            'question',
            'response'
        ]));

        if ($request->has('response') && $request->response !== null) {
            $consultation->responded_at = now();
            $consultation->status = 'responded';
            $consultation->save();
        }

        return response()->json([
            'message' => 'Consultation updated successfully',
            'consultation' => $consultation->load(
                'patient',
                'requestingDoctor.user',
                'specialist.user',
                'messages.sender'
            ),
        ]);
    }

    public function destroy(Request $request, Consultation $consultation)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        if (
            $consultation->requesting_doctor_id !== $doctor->id &&
            $consultation->specialist_id !== $doctor->id
        ) {
            return response()->json([
                'message' => 'Unauthorized to delete this consultation.',
            ], 403);
        }

        $consultation->delete();

        return response()->json([
            'message' => 'Consultation deleted successfully',
        ]);
    }
}

