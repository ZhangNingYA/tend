"""Build reproducible, source-only tutorial downloads using the standard library."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
for name in ["langchain-lessons", "langchain-study"]:
    source = root / "examples" / name
    files = sorted(
        p for p in source.rglob("*")
        if p.is_file() and "node_modules" not in p.parts
        and (p.suffix in {".ts", ".mjs", ".json", ".md"} or p.name in {".env.example", ".gitignore"})
    )
    target = root / "public" / "downloads" / (name + ".zip")
    target.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(target, "w", ZIP_DEFLATED) as bundle:
        for path in files:
            entry = ZipInfo(str(Path(name) / path.relative_to(source)), date_time=(2026, 12, 5, 0, 0, 0))
            entry.compress_type = ZIP_DEFLATED
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, path.read_bytes())
    with ZipFile(target) as bundle:
        assert bundle.testzip() is None
        for path in files:
            assert bundle.read(str(Path(name) / path.relative_to(source))) == path.read_bytes()
    print(f"{name}: {len(files)} source/configuration files verified")
