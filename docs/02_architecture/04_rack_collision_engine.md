# Rack Elevation & U-Space Collision Engine

## 1. Concept & Mathematical Formula

A server rack has a total capacity (e.g. 42U or 48U). When mounting a device at bottom unit $U_{start}$ with height $U_{height}$, its occupied interval is:

$$I_{new} = [U_{start}, U_{start} + U_{height} - 1]$$

A collision occurs with an existing device $E$ if and only if:

$$\max(I_{new}.start, I_E.start) \le \min(I_{new}.end, I_E.end)$$

---

## 2. SQL Collision Query Implementation

```sql
-- Checks if any existing deployed asset overlaps with proposed U space in the same rack
SELECT id, asset_tag, rack_unit_start, rack_unit_height
FROM assets
WHERE location_id = $1
  AND status = 'deployed'
  AND id != $2 -- Exclude self if updating
  AND (
      (rack_unit_start <= ($3 + $4 - 1))
      AND
      ((rack_unit_start + rack_unit_height - 1) >= $3)
  );
```

---

## 3. Go Service Layer Validation

```go
func (s *AssetService) ValidateRackPlacement(ctx context.Context, rackID string, assetID string, uStart, uHeight int) error {
    rack, err := s.locRepo.GetByID(ctx, rackID)
    if err != nil {
        return err
    }
    
    // Bounds check
    if uStart < 1 || (uStart + uHeight - 1) > rack.CapacityTotal {
        return domain.ErrOutOfBounds
    }
    
    // Collision check
    conflicts, err := s.assetRepo.GetCollisions(ctx, rackID, assetID, uStart, uHeight)
    if err != nil {
        return err
    }
    if len(conflicts) > 0 {
        return domain.ErrRackUnitOccupied
    }
    return nil
}
```
