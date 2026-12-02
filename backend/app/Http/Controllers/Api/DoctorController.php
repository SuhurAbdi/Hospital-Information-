<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    public function index()
    {
        return response()->json(
            Doctor::with('user', 'hospital', 'department', 'specializations')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'hospital_id' => 'required|exists:hospitals,id',
            'department_id' => 'nullable|exists:departments,id',
            'license_number' => 'required|string|max:255|unique:doctors,license_number',
            'phone' => 'nullable|string|max:50',
            'status' => 'sometimes|string|max:50',
        ]);

        $doctor = Doctor::create([
            'user_id' => $request->user_id,
            'hospital_id' => $request->hospital_id,
            'department_id' => $request->department_id,
            'license_number' => $request->license_number,
            'phone' => $request->phone,
            'status' => $request->status ?? 'active',
        ]);

        return response()->json([
            'message' => 'Doctor created successfully',
            'doctor' => $doctor->load(
                'user',
                'hospital',
                'department',
                'specializations'
            ),
        ], 201);
    }

    public function show(Doctor $doctor)
    {
        return response()->json(
            $doctor->load(
                'user',
                'hospital',
                'department',
                'specializations'
            )
        );
    }

    public function update(Request $request, Doctor $doctor)
    {
        $request->validate([
            'user_id' => 'sometimes|required|exists:users,id',
            'hospital_id' => 'sometimes|required|exists:hospitals,id',
            'department_id' => 'nullable|exists:departments,id',
            'license_number' => 'sometimes|required|string|max:255|unique:doctors,license_number,' . $doctor->id,
            'phone' => 'nullable|string|max:50',
            'status' => 'sometimes|string|max:50',
        ]);

        $doctor->update($request->only([
            'user_id',
            'hospital_id',
            'department_id',
            'license_number',
            'phone',
            'status',
        ]));

        return response()->json([
            'message' => 'Doctor updated successfully',
            'doctor' => $doctor->load(
                'user',
                'hospital',
                'department',
                'specializations'
            ),
        ]);
    }

    public function destroy(Doctor $doctor)
    {
        $doctor->delete();

        return response()->json([
            'message' => 'Doctor deleted successfully',
        ]);
    }
}