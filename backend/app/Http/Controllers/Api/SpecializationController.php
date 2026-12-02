<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Specialization;
use Illuminate\Http\Request;

class SpecializationController extends Controller
{
    public function index()
    {
        return response()->json(
            Specialization::with('doctors')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:specializations,name',
            'description' => 'nullable|string',
            'status' => 'sometimes|boolean',
        ]);

        $specialization = Specialization::create([
            'name' => $request->name,
            'description' => $request->description,
            'status' => $request->status ?? true,
        ]);

        return response()->json([
            'message' => 'Specialization created successfully',
            'specialization' => $specialization->load('doctors'),
        ], 201);
    }

    public function show(Specialization $specialization)
    {
        return response()->json(
            $specialization->load('doctors')
        );
    }

    public function update(Request $request, Specialization $specialization)
    {
        $request->validate([
            'name' => 'sometimes|required|string|max:255|unique:specializations,name,' . $specialization->id,
            'description' => 'nullable|string',
            'status' => 'sometimes|boolean',
        ]);

        $specialization->update($request->only([
            'name',
            'description',
            'status',
        ]));

        return response()->json([
            'message' => 'Specialization updated successfully',
            'specialization' => $specialization->load('doctors'),
        ]);
    }

    public function destroy(Specialization $specialization)
    {
        $specialization->delete();

        return response()->json([
            'message' => 'Specialization deleted successfully',
        ]);
    }
}