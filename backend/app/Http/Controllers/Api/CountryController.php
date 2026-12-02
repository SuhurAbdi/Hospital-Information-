<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Country;
use Illuminate\Http\Request;

class CountryController extends Controller
{
    public function index()
    {
        return response()->json(
            Country::with('regions')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:3|unique:countries,code',
            'status' => 'sometimes|boolean',
        ]);

        $country = Country::create([
            'name' => $request->name,
            'code' => strtoupper($request->code),
            'status' => $request->status ?? true,
        ]);

        return response()->json([
            'message' => 'Country created successfully',
            'country' => $country,
        ], 201);
    }

    public function show(Country $country)
    {
        return response()->json(
            $country->load('regions')
        );
    }

    public function update(Request $request, Country $country)
    {
        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'code' => 'sometimes|required|string|max:3|unique:countries,code,' . $country->id,
            'status' => 'sometimes|boolean',
        ]);

        $country->update([
            'name' => $request->name ?? $country->name,
            'code' => $request->code
                ? strtoupper($request->code)
                : $country->code,
            'status' => $request->has('status')
                ? $request->status
                : $country->status,
        ]);

        return response()->json([
            'message' => 'Country updated successfully',
            'country' => $country,
        ]);
    }

    public function destroy(Country $country)
    {
        $country->delete();

        return response()->json([
            'message' => 'Country deleted successfully',
        ]);
    }
}