<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Region;
use Illuminate\Http\Request;

class RegionController extends Controller
{
    public function index()
    {
        return response()->json(
            Region::with('country')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'country_id' => 'required|exists:countries,id',
            'name' => 'required|string|max:255',
            'status' => 'sometimes|boolean',
        ]);

        $region = Region::create([
            'country_id' => $request->country_id,
            'name' => $request->name,
            'status' => $request->status ?? true,
        ]);

        return response()->json([
            'message' => 'Region created successfully',
            'region' => $region->load('country'),
        ], 201);
    }

    public function show(Region $region)
    {
        return response()->json(
            $region->load('country', 'hospitals')
        );
    }

    public function update(Request $request, Region $region)
    {
        $request->validate([
            'country_id' => 'sometimes|required|exists:countries,id',
            'name' => 'sometimes|required|string|max:255',
            'status' => 'sometimes|boolean',
        ]);

        $region->update($request->only([
            'country_id',
            'name',
            'status',
        ]));

        return response()->json([
            'message' => 'Region updated successfully',
            'region' => $region->load('country'),
        ]);
    }

    public function destroy(Region $region)
    {
        $region->delete();

        return response()->json([
            'message' => 'Region deleted successfully',
        ]);
    }
}