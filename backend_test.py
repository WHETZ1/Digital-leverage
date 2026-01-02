import requests
import sys
import json
from datetime import datetime

class SmartEstimatorAPITester:
    def __init__(self, base_url="https://smart-estimator-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_task_ids = []
        self.created_swms_ids = []

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else f"{self.api_url}/"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test API health check"""
        success, response = self.run_test(
            "API Health Check",
            "GET",
            "",
            200
        )
        return success

    def test_create_task_low_complexity(self):
        """Test creating a task with low complexity"""
        task_data = {
            "name": "Basic Wiring Check",
            "materials": 50.0,
            "status": "Active",
            "complexity": "Low",
            "role": "Apprentice"
        }
        success, response = self.run_test(
            "Create Task (Low Complexity - Apprentice)",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            # Verify calculations: Low = 2h, Apprentice = $30/h, net = 60, total = (60+50)*1.1 = 121
            expected_hours = 2
            expected_net = 60.0
            expected_total = 121.0
            
            if (response.get('hours') == expected_hours and 
                response.get('net') == expected_net and 
                abs(response.get('total', 0) - expected_total) < 0.01):
                print(f"✅ Calculations correct: {expected_hours}h, ${expected_net} net, ${expected_total} total")
            else:
                print(f"❌ Calculation error: got {response.get('hours')}h, ${response.get('net')} net, ${response.get('total')} total")
                print(f"   Expected: {expected_hours}h, ${expected_net} net, ${expected_total} total")
        return success

    def test_create_task_medium_complexity(self):
        """Test creating a task with medium complexity"""
        task_data = {
            "name": "Switchboard Installation",
            "materials": 200.0,
            "status": "Active",
            "complexity": "Medium",
            "role": "Tradesman"
        }
        success, response = self.run_test(
            "Create Task (Medium Complexity - Tradesman)",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            # Verify calculations: Medium = 5h, Tradesman = $65/h, net = 325, total = (325+200)*1.1 = 577.5
            expected_hours = 5
            expected_net = 325.0
            expected_total = 577.5
            
            if (response.get('hours') == expected_hours and 
                response.get('net') == expected_net and 
                abs(response.get('total', 0) - expected_total) < 0.01):
                print(f"✅ Calculations correct: {expected_hours}h, ${expected_net} net, ${expected_total} total")
            else:
                print(f"❌ Calculation error: got {response.get('hours')}h, ${response.get('net')} net, ${response.get('total')} total")
        return success

    def test_create_task_high_complexity(self):
        """Test creating a task with high complexity"""
        task_data = {
            "name": "Complex Electrical Design",
            "materials": 500.0,
            "status": "Draft",
            "complexity": "High",
            "role": "Master"
        }
        success, response = self.run_test(
            "Create Task (High Complexity - Master)",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            # Verify calculations: High = 13h, Master = $110/h, net = 1430, total = (1430+500)*1.1 = 2123
            expected_hours = 13
            expected_net = 1430.0
            expected_total = 2123.0
            
            if (response.get('hours') == expected_hours and 
                response.get('net') == expected_net and 
                abs(response.get('total', 0) - expected_total) < 0.01):
                print(f"✅ Calculations correct: {expected_hours}h, ${expected_net} net, ${expected_total} total")
            else:
                print(f"❌ Calculation error: got {response.get('hours')}h, ${response.get('net')} net, ${response.get('total')} total")
        return success

    def test_get_all_tasks(self):
        """Test getting all tasks"""
        success, response = self.run_test(
            "Get All Tasks",
            "GET",
            "tasks",
            200
        )
        if success:
            print(f"✅ Retrieved {len(response)} tasks")
        return success

    def test_update_task_status(self):
        """Test updating task status"""
        if not self.created_task_ids:
            print("❌ No tasks available to update")
            return False
            
        task_id = self.created_task_ids[0]
        update_data = {"status": "Completed"}
        
        success, response = self.run_test(
            "Update Task Status",
            "PUT",
            f"tasks/{task_id}",
            200,
            data=update_data
        )
        if success and response.get('status') == 'Completed':
            print(f"✅ Status updated to Completed")
        return success

    def test_get_statistics(self):
        """Test getting statistics"""
        success, response = self.run_test(
            "Get Statistics",
            "GET",
            "stats",
            200
        )
        if success:
            print(f"✅ Stats: Gross=${response.get('total_gross', 0):.2f}, Hours={response.get('total_hours', 0)}, Materials=${response.get('total_materials', 0):.2f}, Tax=${response.get('total_tax', 0):.2f}")
        return success

    def test_delete_task(self):
        """Test deleting a task"""
        if not self.created_task_ids:
            print("❌ No tasks available to delete")
            return False
            
        task_id = self.created_task_ids[-1]  # Delete the last created task
        
        success, response = self.run_test(
            "Delete Task",
            "DELETE",
            f"tasks/{task_id}",
            200
        )
        if success:
            self.created_task_ids.remove(task_id)
            print(f"✅ Task {task_id} deleted successfully")
        return success

    def test_invalid_task_operations(self):
        """Test error handling for invalid operations"""
        # Test getting non-existent task
        success, response = self.run_test(
            "Get Non-existent Task",
            "PUT",
            "tasks/invalid-id",
            404,
            data={"status": "Active"}
        )
        
        # Test deleting non-existent task
        success2, response2 = self.run_test(
            "Delete Non-existent Task",
            "DELETE",
            "tasks/invalid-id",
            404
        )
        
        return success and success2

def main():
    print("🚀 Starting Smart Estimator OMNI API Tests")
    print("=" * 60)
    
    tester = SmartEstimatorAPITester()
    
    # Run all tests
    tests = [
        tester.test_health_check,
        tester.test_create_task_low_complexity,
        tester.test_create_task_medium_complexity,
        tester.test_create_task_high_complexity,
        tester.test_get_all_tasks,
        tester.test_update_task_status,
        tester.test_get_statistics,
        tester.test_delete_task,
        tester.test_invalid_task_operations
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
            tester.tests_run += 1
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())