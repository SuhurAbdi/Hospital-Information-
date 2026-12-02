<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hospital;
use Illuminate\Http\Request;

class HospitalController extends Controller
{
    public function index()
    {
        return response()->json(
            Hospital::with('region')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'region_id' => 'required|exists:regions,id',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:255|unique:hospitals,code',
            'address' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'status' => 'sometimes|boolean',
        ]);

        $hospital = Hospital::create([
            'region_id' => $request->region_id,
            'name' => $request->name,
            'code' => strtoupper($request->code),
            'address' => $request->address,
            'phone' => $request->phone,
            'email' => $request->email,
            'status' => $request->status ?? true,
        ]);

        return response()->json([
            'message' => 'Hospital created successfully',
            'hospital' => $hospital->load('region'),
        ], 201);
    }

    public function show(Hospital $hospital)
    {
        return response()->json(
            $hospital->load('region', 'departments', 'doctors', 'patients')
        );
    }

    public function update(Request $request, Hospital $hospital)
    {
        $request->validate([
            'region_id' => 'sometimes|required|exists:regions,id',
            'name' => 'sometimes|required|string|max:255',
            'code' => 'sometimes|required|string|max:255|unique:hospitals,code,' . $hospital->id,
            'address' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'status' => 'sometimes|boolean',
        ]);

        $hospital->update($request->only([
            'region_id',
            'name',
            'code',
            'address',
            'phone',
            'email',
            'status',
        ]));

        return response()->json([
            'message' => 'Hospital updated successfully',
            'hospital' => $hospital->load('region'),
        ]);
    }

    public function destroy(Hospital $hospital)
    {
        $hospital->delete();

        return response()->json([
            'message' => 'Hospital deleted successfully',
        ]);
    }
}