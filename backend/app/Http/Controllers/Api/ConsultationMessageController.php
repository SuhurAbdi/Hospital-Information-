<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ConsultationMessage;
use App\Models\Consultation;
use App\Notifications\ConsultationMessageReceived;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;


class ConsultationMessageController extends Controller
{
    public function index(Request $request)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        return response()->json(
            ConsultationMessage::whereHas(
                'consultation',
                function ($query) use ($doctor) {
                    $query->where(
                        'requesting_doctor_id',
                        $doctor->id
                    )
                    ->orWhere(
                        'specialist_id',
                        $doctor->id
                    );
                }
            )
            ->with(
                'consultation',
                'sender'
            )
            ->orderBy('created_at', 'asc')
            ->get()
        );
    }


    public function store(Request $request)
    {
        $request->validate([
            'consultation_id' => [
                'required',
                'exists:consultations,id',
            ],

            'message' => [
                'required',
                'string',
            ],

            'attachment' => [
                'nullable',
                'string',
            ],
        ]);


        /*
        |--------------------------------------------------------------------------
        | Get logged-in doctor
        |--------------------------------------------------------------------------
        */

        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }


        /*
        |--------------------------------------------------------------------------
        | Find consultation
        |--------------------------------------------------------------------------
        */

        $consultation = Consultation::findOrFail(
            $request->consultation_id
        );


        /*
        |--------------------------------------------------------------------------
        | Check whether doctor belongs to consultation
        |--------------------------------------------------------------------------
        */

        $isRequestingDoctor =
            $consultation->requesting_doctor_id ===
            $doctor->id;

        $isSpecialist =
            $consultation->specialist_id ===
            $doctor->id;


        if (
            !$isRequestingDoctor &&
            !$isSpecialist
        ) {
            return response()->json([
                'message' =>
                    'Unauthorized to add a message to this consultation.',
            ], 403);
        }


        /*
        |--------------------------------------------------------------------------
        | Determine recipient
        |--------------------------------------------------------------------------
        |
        | Doctor → Specialist
        | Specialist → Requesting Doctor
        |
        */

        if ($isRequestingDoctor) {

            $recipientDoctorId =
                $consultation->specialist_id;

            $newStatus = 'in_progress';

        } else {

            $recipientDoctorId =
                $consultation->requesting_doctor_id;

            $newStatus = 'responded';
        }


        /*
        |--------------------------------------------------------------------------
        | Create consultation message
        |--------------------------------------------------------------------------
        */

        $consultationMessage =
            ConsultationMessage::create([
                'consultation_id' =>
                    $consultation->id,

                'sender_id' =>
                    $request->user()->id,

                'message' =>
                    $request->message,

                'attachment' =>
                    $request->attachment,
            ]);


        /*
        |--------------------------------------------------------------------------
        | Update consultation status
        |--------------------------------------------------------------------------
        */

        $consultation->update([
            'status' => $newStatus,
        ]);


        /*
        |--------------------------------------------------------------------------
        | Find recipient doctor
        |--------------------------------------------------------------------------
        */

        $recipientDoctor =
            \App\Models\Doctor::with('user')
                ->find($recipientDoctorId);


        /*
        |--------------------------------------------------------------------------
        | Send notification
        |--------------------------------------------------------------------------
        */

        if (
            $recipientDoctor &&
            $recipientDoctor->user
        ) {

            $recipientDoctor->user->notify(
                new ConsultationMessageReceived(
                    $consultation,
                    $consultationMessage,
                    $request->user()
                )
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Return response
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'message' =>
                'Consultation message sent successfully.',

            'consultation_status' =>
                $consultation->status,

            'recipient' =>
                $recipientDoctor?->user?->name,

            'consultation_message' =>
                $consultationMessage->load(
                    'consultation',
                    'sender'
                ),
        ], 201);
    }


    public function show(
        Request $request,
        ConsultationMessage $consultationMessage
    ) {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        $consultation =
            $consultationMessage->consultation;

        if (
            $consultation->requesting_doctor_id !==
                $doctor->id
            &&
            $consultation->specialist_id !==
                $doctor->id
        ) {
            return response()->json([
                'message' =>
                    'Unauthorized to access this consultation message.',
            ], 403);
        }

        return response()->json(
            $consultationMessage->load(
                'consultation',
                'sender'
            )
        );
    }


    public function update(
        Request $request,
        ConsultationMessage $consultationMessage
    ) {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        $consultation =
            $consultationMessage->consultation;

        if (
            $consultation->requesting_doctor_id !==
                $doctor->id
            &&
            $consultation->specialist_id !==
                $doctor->id
        ) {
            return response()->json([
                'message' =>
                    'Unauthorized to update this consultation message.',
            ], 403);
        }

        $request->validate([
            'message' =>
                'sometimes|required|string',

            'attachment' =>
                'nullable|string',

            'read_at' =>
                'nullable|date',
        ]);

        $consultationMessage->update(
            $request->only([
                'message',
                'attachment',
                'read_at',
            ])
        );

        return response()->json([
            'message' =>
                'Consultation message updated successfully',

            'consultation_message' =>
                $consultationMessage->load(
                    'consultation',
                    'sender'
                ),
        ]);
    }


    public function destroy(
        Request $request,
        ConsultationMessage $consultationMessage
    ) {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 403);
        }

        $consultation =
            $consultationMessage->consultation;

        if (
            $consultation->requesting_doctor_id !==
                $doctor->id
            &&
            $consultation->specialist_id !==
                $doctor->id
        ) {
            return response()->json([
                'message' =>
                    'Unauthorized to delete this consultation message.',
            ], 403);
        }

        $consultationMessage->delete();

        return response()->json([
            'message' =>
                'Consultation message deleted successfully',
        ]);
    }
}
