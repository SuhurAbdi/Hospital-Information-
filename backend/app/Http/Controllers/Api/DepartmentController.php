<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index()
    {
        return response()->json(
            Department::with('hospital')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'hospital_id' => 'required|exists:hospitals,id',
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|boolean',
        ]);

        $department = Department::create([
            'hospital_id' => $request->hospital_id,
            'name' => $request->name,
            'code' => $request->code,
            'description' => $request->description,
            'status' => $request->status ?? true,
        ]);

        return response()->json([
            'message' => 'Department created successfully',
            'department' => $department->load('hospital'),
        ], 201);
    }

    public function show(Department $department)
    {
        return response()->json(
            $department->load('hospital', 'doctors')
        );
    }

    public function update(Request $request, Department $department)
    {
        $request->validate([
            'hospital_id' => 'sometimes|required|exists:hospitals,id',
            'name' => 'sometimes|required|string|max:255',
            'code' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|boolean',
        ]);

        $department->update($request->only([
            'hospital_id',
            'name',
            'code',
            'description',
            'status',
        ]));

        return response()->json([
            'message' => 'Department updated successfully',
            'department' => $department->load('hospital'),
        ]);
    }

    public function destroy(Department $department)
    {
        $department->delete();

        return response()->json([
            'message' => 'Department deleted successfully',
        ]);
    }
}