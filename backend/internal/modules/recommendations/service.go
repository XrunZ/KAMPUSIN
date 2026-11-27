package recommendations

import (
	"context"
	"fmt"

	"kampusin/backend/internal/modules/opportunities"
)

type Item struct {
	Opportunity opportunities.Opportunity `json:"opportunity"`
	Reason      string                    `json:"reason"`
}

type Service struct {
	opps *opportunities.Service
}

func NewService(opps *opportunities.Service) *Service { return &Service{opps: opps} }

// List mencocokkan peluang dengan kategori minat pengguna. Tidak ada klaim AI:
// alasan rekomendasi berasal dari kategori yang benar-benar dipilih pengguna.
func (s *Service) List(ctx context.Context, userID string, limit int) ([]Item, error) {
	items, err := s.opps.Recommended(ctx, userID, limit)
	if err != nil {
		return nil, err
	}
	out := make([]Item, 0, len(items))
	for _, o := range items {
		out = append(out, Item{
			Opportunity: o,
			Reason:      fmt.Sprintf("Sesuai minat Anda pada kategori %s", o.CategoryName),
		})
	}
	return out, nil
}
