"""Write Kombai's Design Creativity Bench parquet files out as one HTML file per page.
Needs pyarrow. Download the dataset's data/*.parquet into data/kombai/ first."""
import os, pyarrow.parquet as pq
os.makedirs("data/kombai/pages", exist_ok=True); os.makedirs("data/kombai/ladders", exist_ok=True)
for r in pq.read_table("data/kombai/designs.parquet").to_pylist():
    open(f"data/kombai/pages/{r['model']}__{r['prompt_id']}.html", "w").write(r["html"])
for r in pq.read_table("data/kombai/ladders.parquet").to_pylist():
    open(f"data/kombai/ladders/{r['study']}__{r['variant']}.html", "w").write(r["html"])
