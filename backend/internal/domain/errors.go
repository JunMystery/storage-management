package domain

import "errors"

var (
	ErrNotFound            = errors.New("record not found")
	ErrAlreadyExists       = errors.New("record already exists")
	ErrUnauthorized        = errors.New("unauthorized")
	ErrForbidden           = errors.New("forbidden")
	ErrInvalidInput        = errors.New("invalid input data")
	ErrAccountLocked       = errors.New("account temporarily locked due to failed attempts")
	ErrRackUnitOccupied    = errors.New("target rack unit is occupied (collision detected)")
	ErrOutOfBounds         = errors.New("target rack unit exceeds total rack capacity")
	ErrInsufficientBalance = errors.New("insufficient inventory balance")
	ErrSetupAlreadyDone    = errors.New("initial system setup has already been completed")
)
