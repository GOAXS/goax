class CostTracker:
    def __init__(self):
        self.costs = {
            "anthropic": 0,
            "openai": 0, 
            "google": 0,
            "cloud": 0
        }
    
    def track_request(self, service, input_tokens, output_tokens):
        rates = {
            "anthropic": {"input": 0.003, "output": 0.015},
            "openai": {"input": 0.00015, "output": 0.0006},
            "google": {"input": 0.000125, "output": 0.000375}
        }
        cost = (input_tokens * rates[service]["input"] + 
                output_tokens * rates[service]["output"]) / 1000
        self.costs[service] += cost
        return cost
    
    def get_total(self):
        return sum(self.costs.values())
    
    def get_breakdown(self):
        return self.costs
