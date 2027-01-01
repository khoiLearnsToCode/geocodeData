# geocodeData

Location, distance and route data for the [CS252-Dalat](https://github.com/khoiLearnsToCode/CS252-Dalat) trip planner, plus the scripts that generate it.

It covers 645 places in and around Đà Lạt: 403 accommodations (`A001`–`A403`), 163 eateries (`E001`–`E163`) and 79 points of interest (`P001`–`P079`).

## Where to put the data in CS252-Dalat

Copy every file below into the `firstsite/` folder of CS252-Dalat, next to `manage.py`.

| File | Contents | In this repo? |
|---|---|---|
| `dalat_eateries.csv` | Eateries and their coordinates | Yes |
| `dalat_pois.csv` | Points of interest and their coordinates | Yes |
| `dalat_accommodations.db` | Accommodations and their coordinates | Yes |
| `dalat_distances.db` | Driving distance between places, in km | Yes |
| `dalat_distance_matrix_named.csv` | Eatery and POI distances as a table | Yes |
| `dalat_routes.db` | Driving route lines drawn on the map (about 276 MB) | **No**, too large for GitHub |

If both repos are cloned side by side, run this from the `geocodeData` folder in PowerShell:

```powershell
Copy-Item dalat_*.csv, dalat_*.db ..\CS252-Dalat\firstsite\
```

The result should look like this:

```
CS252-Dalat/
└── firstsite/
    ├── manage.py
    ├── dalat_accommodations.db
    ├── dalat_distance_matrix_named.csv
    ├── dalat_distances.db
    ├── dalat_eateries.csv
    ├── dalat_pois.csv
    └── dalat_routes.db
```

If either CSV changed, reload it into the web app from `firstsite/`. This deletes and recreates all eateries and POIs in the app's database:

```powershell
python manage.py load_data
```

## Getting `dalat_routes.db`

Git ignores this file, so a fresh clone does not have it. Ask a team member for a copy, or rebuild it as described below. A complete file has 253,374 routes.

The web app still runs without it: the itinerary map then requests routes from the public OSRM server.

### Rebuild it

You need Docker, and an OSRM server with the map of Vietnam listening on port 5000.

1. Create a folder outside this repo and download [vietnam-latest.osm.pbf](https://download.geofabrik.de/asia/vietnam-latest.osm.pbf) into it.
2. From that folder, prepare the map and start the server (PowerShell). Preparing the whole country needs several GB of RAM.

   ```powershell
   docker run --rm -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-extract -p /opt/car.lua /data/vietnam-latest.osm.pbf
   docker run --rm -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-contract /data/vietnam-latest.osrm
   docker run -d --name dalat-osrm -p 127.0.0.1:5000:5000 -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-routed --algorithm ch /data/vietnam-latest.osrm
   ```

3. From this repo, with the virtual environment below active, build the routes. Together the scripts take at least 45 minutes.

   ```powershell
   python calculate_routes.py
   python calculate_accommodation_routes.py
   ```

4. Copy `dalat_routes.db` into `CS252-Dalat/firstsite/`.

If you change any coordinates, recalculate the distances as well, before copying the files:

```powershell
python calculate_matrix.py
python calculate_accommodation_distances.py
```

## Run the route viewer

A small Flask app that shows the route between two places. It needs `dalat_routes.db` in this folder.

```powershell
python -m venv venv
venv\Scripts\activate
pip install Flask pandas requests polyline
python app.py
```

Then open http://localhost:8080.
